import { Component } from '@angular/core';
import { HeaderComponent } from "./components/header/header";
import { RouterModule } from "@angular/router";
import { FooterComponent } from "./components/footer/footer";

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrls: ['./app.scss'],
  imports: [HeaderComponent, RouterModule, FooterComponent]
})
export class AppComponent {
  onSearch(_term: string): void {
    // Header already handles navigation; keep this handler as a safe no-op.
  }
}
