import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-match-button',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './match-button.component.html',
  styleUrls: ['./match-button.component.scss']
})
export class MatchButtonComponent {
  @Output() clickMatch = new EventEmitter<void>();
  onClick() {
    this.clickMatch.emit();
  }
}
