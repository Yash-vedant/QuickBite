import {
  Component,
  Input
} from '@angular/core';

import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-page-loader',
  standalone: true,
  imports: [
    MatIconModule
  ],
  templateUrl: './page-loader.component.html',
  styleUrl: './page-loader.component.css'
})
export class PageLoaderComponent {

  @Input()
  message = 'Loading...';

  @Input()
  fullScreen = false;
}