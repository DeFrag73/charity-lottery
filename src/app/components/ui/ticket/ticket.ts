import { Component, input } from '@angular/core';

import { Prize } from '../../../models/prize';
import { NARROW, WIDE } from './ticket-cut';

@Component({
  selector: 'app-ticket',
  imports: [],
  templateUrl: './ticket.html',
  styleUrls: ['./ticket.scss', './ticket-paper.scss', './ticket-tear.scss'],
  host: {
    '[class.is-torn]': 'torn()',
    '[style.--wide-body]': 'wide.body.whole',
    '[style.--wide-body-torn]': 'wide.body.torn',
    '[style.--wide-stub]': 'wide.stub.whole',
    '[style.--wide-stub-torn]': 'wide.stub.torn',
    '[style.--wide-photo]': 'wide.photo.whole',
    '[style.--wide-photo-torn]': 'wide.photo.torn',
    '[style.--narrow-body]': 'narrow.body.whole',
    '[style.--narrow-body-torn]': 'narrow.body.torn',
    '[style.--narrow-stub]': 'narrow.stub.whole',
    '[style.--narrow-stub-torn]': 'narrow.stub.torn',
  },
})
export class Ticket {
  readonly prize = input.required<Prize>();
  /** Надірвати квиток без наведення мишки. */
  readonly torn = input(false);

  protected readonly wide = WIDE;
  protected readonly narrow = NARROW;
}
