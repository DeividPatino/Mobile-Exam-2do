import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ProfileButtonComponent } from './ui/profile-button/profile-button.component';
import { MatchButtonComponent } from './ui/match-button/match-button.component';
import { ChatButtonComponent } from './ui/chat-button/chat-button.component';

@NgModule({
  declarations: [],
  imports: [CommonModule, IonicModule, ProfileButtonComponent, MatchButtonComponent, ChatButtonComponent],
  exports: [CommonModule, IonicModule, ProfileButtonComponent, MatchButtonComponent, ChatButtonComponent],
})
export class SharedModule {}
