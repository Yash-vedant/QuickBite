"""Run against an isolated local stack with Python 3, after starting Spring Boot."""
import json
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError

tokens = {}

def call(path, role='', method='GET', data=None, denied=None):
    headers = {'Content-Type': 'application/json'}
    if role:
        headers['Authorization'] = 'Bearer ' + tokens[role]
    req = Request('http://127.0.0.1:8080/api/' + path,
                  json.dumps(data).encode() if data is not None else None,
                  headers, method=method)
    try:
        with urlopen(req, timeout=15) as response:
            result = response.read()
    except HTTPError as error:
        if error.code == denied:
            return
        raise AssertionError((path, error.code, error.read()[:500])) from error
    assert not denied, path
    return json.loads(result) if result else None

for role in ['owner', 'rider', 'customer', 'admin']:
    tokens[role] = call('auth/login', method='POST', data={
        'email': role + '@quickbite.test', 'password': 'QuickBite@123'})['token']

call('admin/users', 'customer', denied=403)
assert len(call('admin/users', 'admin')) >= 4
restaurant = next(r for r in call('restaurants') if r['name'] == 'Deccan Kitchen')
menu = call('restaurants/' + restaurant['restaurantId'] + '/menu/available')
dish = next(d for d in menu if d['name'] == 'Chicken Biryani')
for method in ['CASH_ON_DELIVERY', 'UPI']:
    cart = call('cart/items', 'customer', 'POST', {'menuItemId': dish['menuItemId'], 'quantity': 1})
    assert cart['totalAmount'] == 240, cart
    order = call('orders', 'customer', 'POST', {'deliveryAddress': '12 Demo Road, Hyderabad',
                                                 'couponCode': 'BITE50', 'deliveryPhone': '9000000000'})
    assert order['totalAmount'] == 242, order
    assert not call('cart', 'customer')['items']
    oid = order['orderId']
    path = 'orders/' + oid
    call(path + '/status?status=CONFIRMED', 'customer', 'PATCH', denied=403)
    call(path + '/status?status=DELIVERED', 'owner', 'PATCH', denied=400)
    payment = call('payments', 'customer', 'POST', {'orderId': oid, 'method': method})
    if method == 'UPI':
        assert call('payments/' + payment['paymentId'] + '/process', 'customer', 'POST')['status'] == 'SUCCESS'
    else:
        assert payment['status'] == 'PENDING'
    for status in ['CONFIRMED', 'PREPARING']:
        assert call(path + '/status?status=' + status, 'owner', 'PATCH')['status'] == status
    rider = call('delivery/available', 'owner')[0]['deliveryPartnerId']
    assert call(path + '/assign-delivery/' + rider, 'owner', 'PATCH')['status'] == 'READY_FOR_PICKUP'
    assert oid in [o['orderId'] for o in call('orders/delivery/my', 'rider')]
    call('delivery/' + path + '/accept', 'rider', 'PATCH')
    assert call(path, 'customer')['status'] == 'OUT_FOR_DELIVERY'
    call('delivery/' + path + '/delivered', 'rider', 'PATCH')
    final = call(path, 'customer')
    assert (final['status'], final['paymentStatus']) == ('DELIVERED', 'PAID')
    assert call('invoices/order/' + oid, 'customer', 'POST')['totalAmount'] == 242
    print(method, 'passed')
assert call('notifications', 'customer')
assert call('admin/analytics/dashboard', 'admin')
print('Role restrictions, notifications and analytics passed')
assert len(call('restaurants?q=dosa')) == 1
assert len(call('restaurants/mine', 'owner')) >= 3
call('restaurants/mine', 'customer', denied=403)
ticket = call('support/tickets', 'customer', 'POST', {
    'category': 'GENERAL', 'subject': 'Delivery', 'description': 'Please confirm delivery.'
})
updated = call('support/tickets/' + ticket['ticketId'] + '/status', 'admin', 'PATCH', {'status': 'RESOLVED'})
assert updated['status'] == 'RESOLVED'
assert call('users/me', 'customer', 'PUT', {
    'firstName':'Demo', 'lastName':'Customer', 'phone':'9000000033'
})['firstName'] == 'Demo'
print('Search, restaurant ownership, support and profile passed')
for state in ['OFFLINE', 'AVAILABLE']:
    assert call('delivery/status?status=' + state, 'rider', 'PATCH')['status'] == state
call('delivery/status?status=BUSY', 'rider', 'PATCH', denied=400)
call('cart/items', 'customer', 'POST', {'menuItemId': dish['menuItemId'], 'quantity': 1})
oid = call('orders','customer','POST',{'deliveryAddress':'Demo Road'})['orderId']
payment = call('payments','customer','POST',{'orderId':oid,'method':'CARD'})
call('payments/' + payment['paymentId'] + '/process','customer','POST')
call('orders/' + oid + '/cancel','customer','PATCH')
cancelled = call('orders/' + oid,'customer')
assert (cancelled['status'],cancelled['paymentStatus']) == ('CANCELLED','REFUNDED')
print('Availability changes, cancellation and simulated refund passed')

# A fresh order ID ensures the Kafka check cannot pass on an old notification.
for _ in range(60):
    notices = call('notifications', 'customer')
    if any(n['type'] == 'ORDER_PLACED' and n['referenceId'] == oid for n in notices):
        break
    time.sleep(1)
else:
    raise AssertionError('Missing order event notification')
item = dish['menuItemId']
url = 'menu/' + item + '/availability?available='
try:
    call(url + 'false', 'owner', 'PATCH')
    available = call('restaurants/' + restaurant['restaurantId'] + '/menu/available')
    assert item not in [m['menuItemId'] for m in available]
finally:
    call(url + 'true', 'owner', 'PATCH')
assert item in [m['menuItemId'] for m in call('restaurants/' + restaurant['restaurantId'] + '/menu/available')]
print('Order event notification and menu cache invalidation passed')
