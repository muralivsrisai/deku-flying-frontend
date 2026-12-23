import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-common-error',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './common-error.html',
  styleUrl: './common-error.css'
})
export class CommonErrorComponent {
  msg = inject(Router).getCurrentNavigation()?.extras.state?.['msg'] || 'An unexpected server error occurred.';
}
