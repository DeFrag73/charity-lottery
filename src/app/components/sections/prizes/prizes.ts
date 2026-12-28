import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { EXTRA_PRIZE, PRIZES } from '../../../data/prizes';
import { Hand } from '../../ui/hand/hand';
import { Ticket } from '../../ui/ticket/ticket';

@Component({
  selector: 'app-prizes',
  imports: [RouterLink, Hand, Ticket],
  templateUrl: './prizes.html',
  styleUrl: './prizes.scss',
})
export class Prizes {
  /** Номер надірваного квитка за порядком на сторінці; додатковий приз останній. */
  readonly tornTicket = input<number | null>(null);

  protected readonly prizes = PRIZES;
  protected readonly extraPrize = EXTRA_PRIZE;
}
