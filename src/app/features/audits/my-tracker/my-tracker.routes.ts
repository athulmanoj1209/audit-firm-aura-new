import { Routes } from '@angular/router';

const myTrackerRoutes: Routes = [
    {
        path: '',
        loadComponent: () => import('./list/my-tracker.component').then((c) => c.MyTrackerComponent),
        data: { breadcrumb: 'My Tracker' }
    }
];

export default myTrackerRoutes;
