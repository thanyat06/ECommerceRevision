import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './order-detail.html',
  styleUrl: './order-detail.css'
})
export class OrderDetailComponent implements OnInit {
  orderService = inject(OrderService);
  private route = inject(ActivatedRoute);

  ngOnInit(): void {
    const orderId = Number(
      this.route.snapshot.paramMap.get('orderId')
    );

    if (Number.isInteger(orderId) && orderId > 0) {
      this.orderService.loadOrder(orderId).subscribe();
    }
  }
}