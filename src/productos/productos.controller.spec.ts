import { GUARDS_METADATA } from '@nestjs/common/constants';
import { ROLES_KEY } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Test, TestingModule } from '@nestjs/testing';
import { ProductosController } from './productos.controller';
import { ProductosService } from './productos.service';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
describe('ProductosController', () => {
  let controller: ProductosController;

  const mockProductosService = {
    create: jest.fn(),
    createMany: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule =
      await Test.createTestingModule({
        controllers: [ProductosController],
        providers: [
          {
            provide: ProductosService,
            useValue: mockProductosService,
          },
        ],
      }).compile();

    controller = module.get<ProductosController>(
      ProductosController,
    );
  });

  it.each([
    { rol: 'admin', permitido: true },
    { rol: 'cajero', permitido: false },
  ])(
    'RolesGuard valida el acceso para $rol',
    ({ rol, permitido }) => {
      const guard = new RolesGuard(new Reflector());

      const context = {
        getHandler: () => ProductosController.prototype.create,
        getClass: () => ProductosController,
        switchToHttp: () => ({
          getRequest: () => ({
            user: { id: 1, rol },
          }),
        }),
      } as unknown as ExecutionContext;

      if (permitido) {
        expect(guard.canActivate(context)).toBe(true);
      } else {
        expect(() => guard.canActivate(context)).toThrow(
          ForbiddenException,
        );
      }
    },
  );

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it.each([
    'create',
    'uploadProducto',
    'createMany',
    'update',
    'remove',
  ] as const)(
    '%s requiere JWT y rol administrador',
    (metodo) => {
      const handler = ProductosController.prototype[metodo];

      const roles = Reflect.getMetadata(ROLES_KEY, handler);
      const guards = Reflect.getMetadata(
        GUARDS_METADATA,
        handler,
      ) ?? [];

      expect(roles).toEqual(['admin']);
      expect(guards).toContain(JwtAuthGuard);
      expect(guards).toContain(RolesGuard);
    },
  );

});