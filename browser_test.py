"""Optional Playwright test. Start a fresh local demo before running."""
import os
from playwright.sync_api import sync_playwright, expect

base = os.getenv('QUICKBITE_URL', 'http://127.0.0.1:4200')
pages = {'owner': 'restaurant', 'customer': 'restaurants', 'rider': 'delivery', 'admin': 'admin'}

def login(browser, role):
    page = browser.new_page()
    page.set_default_timeout(15000)
    page.goto(base + '/login', wait_until='domcontentloaded')
    page.fill('[formcontrolname=email]', role + '@quickbite.test')
    page.fill('[formcontrolname=password]', 'QuickBite@123')
    page.click('button[type=submit]')
    page.wait_for_url('**/' + pages[role])
    return page

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
    customer = login(browser, 'customer')
    customer.locator('article').filter(has_text='Deccan Kitchen').locator('button').last.click()
    customer.get_by_text('View menu').first.click()
    customer.get_by_text('Add to cart').first.click()
    customer.get_by_text('View cart').first.click()
    customer.get_by_text('Proceed to checkout').click()
    customer.fill('[name=manualAddress]', 'Flat 123 Demo Towers, Hyderabad')
    customer.fill('[name=deliveryPhone]', '9000000000')
    customer.get_by_text('Place order', exact=True).click()
    customer.get_by_text('Confirm Cash on Delivery').click()
    customer.get_by_text('View order', exact=True).click()
    customer.wait_for_url('**/customer/orders/*')
    print('Customer checkout passed')

    owner = login(browser, 'owner')
    owner.locator('article').filter(has_text='Deccan Kitchen').get_by_text('Orders', exact=True).click()
    order_id = customer.url.rsplit('/', 1)[-1][:8].upper()
    row = owner.locator('article').filter(has_text='#' + order_id)
    row.locator('select').first.select_option('CONFIRMED')
    row.locator('select').first.select_option('PREPARING')
    with owner.expect_response(lambda r: '/assign-delivery/' in r.url) as assigned:
        row.locator('select').nth(1).select_option(index=1)
    assert assigned.value.ok
    print('Restaurant confirmation, preparation and assignment passed')

    rider = login(browser, 'rider')
    rider.get_by_text('Accept order').first.click()
    with rider.expect_response(lambda r: r.url.endswith('/delivered')) as delivered:
        rider.get_by_text('Collect cash if due').first.click()
    assert delivered.value.ok
    customer.reload(wait_until='domcontentloaded')
    customer.get_by_text('View invoice').click()
    expect(customer.locator('body')).to_contain_text('QB-INV-', timeout=15000)
    print('Delivery and invoice passed')

    admin = login(browser, 'admin')
    expect(admin.locator('body')).to_contain_text('Dashboard')
    admin.goto(base + '/admin/coupons', wait_until='domcontentloaded')
    expect(admin.locator('body')).to_contain_text('BITE50')
    print('Admin view passed')
    browser.close()
