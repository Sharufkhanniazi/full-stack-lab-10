import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Public } from '../common/decorators/public.decorator';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  @Public()
  create(@Body() input: CreateOrderDto) {
    return this.orders.create(input);
  }

  @Get('admin')
  @UseGuards(RolesGuard)
  @Roles('admin')
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return { requestedBy: user.id, orders: this.orders.findAll() };
  }
}
