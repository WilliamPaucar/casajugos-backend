import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ProductoInsumoService } from './productos-insumos.service';
import { CreateProductoInsumoDto } from './dto/create-producto-insumo.dto';
import { UpdateProductoInsumoDto } from './dto/update-producto-insumo.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
@Controller('producto-insumo')
export class ProductoInsumoController {
  constructor(private readonly service: ProductoInsumoService) { }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  create(@Body() dto: CreateProductoInsumoDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':producto_id/:insumo_id')
  findOne(
    @Param('producto_id') producto_id: number,
    @Param('insumo_id') insumo_id: number,
  ) {
    return this.service.findOne(producto_id, insumo_id);
  }

  @Put(':producto_id/:insumo_id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  update(
    @Param('producto_id') producto_id: number,
    @Param('insumo_id') insumo_id: number,
    @Body() dto: UpdateProductoInsumoDto,
  ) {
    return this.service.update(producto_id, insumo_id, dto);
  }

  @Delete(':producto_id/:insumo_id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  remove(
    @Param('producto_id') producto_id: number,
    @Param('insumo_id') insumo_id: number,
  ) {
    return this.service.remove(producto_id, insumo_id);
  }
}
