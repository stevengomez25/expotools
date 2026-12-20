import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Oacr } from './pages/oacr/oacr';
import { Oar } from './pages/oar/oar';
import { Reminders } from './pages/reminders/reminders';
import { Sb } from './pages/sb/sb';

export const routes: Routes = [
    {path:'', component: Home},
    {path:'oar', component: Oar},
    {path:'oacr', component: Oacr},
    {path:'reminders', component: Reminders},
    {path:'sb', component: Sb}
    
];
