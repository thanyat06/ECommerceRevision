import {
  Component,
  ChangeDetectionStrategy,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { AdminDashboardService } from '../../services/admin-dashboard.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminDashboardComponent implements OnInit {

  constructor(public dashboardService: AdminDashboardService) {}

  ngOnInit(): void {
    this.dashboardService.loadDashboard();
  }
}