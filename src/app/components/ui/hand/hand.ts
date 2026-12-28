import { Component, input } from '@angular/core';

import { EXTRA_PRIZE } from '../../../data/prizes';
import { Prize } from '../../../models/prize';

@Component({
  selector: 'app-hand',
  imports: [],
  templateUrl: './hand.html',
  styleUrl: './hand.scss',
})
export class Hand {
  readonly prizes = input.required<Prize[]>();
  protected readonly extraImage = EXTRA_PRIZE.image;
}
