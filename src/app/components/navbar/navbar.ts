import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
} )
export class Navbar {
  readonly openMenu = signal<'ops' | 'aux' | null>(null);

  toggleMenu(menu: 'ops' | 'aux'): void {
    this.openMenu.update((current) => (current === menu ? null : menu));
  }

  closeMenus(): void {
    this.openMenu.set(null);
  }

  isOpsActive(): boolean {
    const path = window.location.pathname;
    return path.startsWith('/oar') || path.startsWith('/oacr');
  }

  isAuxActive(): boolean {
    const path = window.location.pathname;
    return path.startsWith('/reminders') || path.startsWith('/sb');
  }
}
