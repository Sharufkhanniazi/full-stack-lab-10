import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  @Public()
  findAll() {
    return this.products.findAll();
  }

  @Get(':id')
  @Public()
  findOne(@Param('id') id: string) {
    return this.products.findOne(id);
  }

  @Get('admin/inventory')
  @UseGuards(RolesGuard)
  @Roles('admin')
  inventory() {
    return this.products.findAll();
  }
}
