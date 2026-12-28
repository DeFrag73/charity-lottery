import { Component } from '@angular/core';

import { Footer } from '../../components/sections/footer/footer';
import { Hero } from '../../components/sections/hero/hero';
import { Prizes } from '../../components/sections/prizes/prizes';
import { StarLine } from '../../components/ui/star-line/star-line';
import { Story } from '../../components/sections/story/story';

@Component({
  selector: 'app-home',
  imports: [StarLine, Hero, Story, Prizes, Footer],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {}
