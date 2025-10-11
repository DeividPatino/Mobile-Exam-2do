import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ProfileButtonComponent } from './ui/profile-button/profile-button.component';

@NgModule({
  declarations: [],
  imports: [CommonModule, IonicModule, ProfileButtonComponent],
  exports: [CommonModule, IonicModule, ProfileButtonComponent],
})
export class SharedModule {}
