import { Component, input } from '@angular/core';

import { Prize } from '../../../models/prize';

@Component({
  selector: 'app-ticket',
  imports: [],
  templateUrl: './ticket.html',
  styleUrl: './ticket.scss',
})
export class Ticket {
  readonly prize = input.required<Prize>();
}
