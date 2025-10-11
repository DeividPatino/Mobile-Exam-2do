import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-profile-button',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './profile-button.component.html',
  styleUrls: ['./profile-button.component.scss']
})
export class ProfileButtonComponent {
  @Output() clickProfile = new EventEmitter<void>();
  onClick() {
    this.clickProfile.emit();
  }
}
