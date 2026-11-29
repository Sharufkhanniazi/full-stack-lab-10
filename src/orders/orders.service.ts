import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ProductsService } from '../products/products.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  private readonly orders: Array<Record<string, unknown>> = [];

  constructor(private readonly products: ProductsService) {}

  create(input: CreateOrderDto) {
    const lines = input.items.map(({ productId, quantity }) => {
      let product;
      try {
        product = this.products.findOne(productId);
      } catch {
        throw new NotFoundException(`Product '${productId}' was not found`);
      }
      return { productId, name: product.name, quantity, unitPrice: product.price, lineTotal: product.price * quantity };
    });
    const order = {
      id: randomUUID(),
      customerName: input.customerName,
      email: input.email,
      shippingAddress: input.shippingAddress,
      items: lines,
      total: Number(lines.reduce((total, item) => total + item.lineTotal, 0).toFixed(2)),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    this.orders.push(order);
    return order;
  }

  findAll() {
    return this.orders;
  }
}
