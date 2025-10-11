import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-chat-button',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './chat-button.component.html',
  styleUrls: ['./chat-button.component.scss']
})
export class ChatButtonComponent {
  @Output() clickChat = new EventEmitter<void>();
  onClick() {
    this.clickChat.emit();
  }
}
