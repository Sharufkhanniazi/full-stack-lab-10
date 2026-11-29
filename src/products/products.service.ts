import { Injectable, NotFoundException } from '@nestjs/common';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  stock: number;
}

@Injectable()
export class ProductsService {
  private readonly products: Product[] = [
    { id: 'tee', name: 'Classic Cotton T-Shirt', description: 'Everyday cotton essential.', price: 29.99, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80', stock: 24 },
    { id: 'sneakers', name: 'Urban Sneakers', description: 'Comfortable everyday sneakers.', price: 64.99, image: 'https://images.unsplash.com/photo-1542291026-7eec2646b?auto=format&fit=crop&w=600&q=80', stock: 12 },
    { id: 'watch', name: 'Minimal Watch', description: 'A clean design for every day.', price: 89.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80', stock: 8 },
  ];

  findAll() {
    return this.products;
  }

  findOne(id: string) {
    const product = this.products.find((item) => item.id === id);
    if (!product) throw new NotFoundException(`Product '${id}' was not found`);
    return product;
  }
}
