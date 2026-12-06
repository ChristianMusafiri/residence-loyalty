import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';

@Controller('clients')
export class ClientsController {
  constructor(private readonly clients: ClientsService) {}

  @Post()
  create(@Body() dto: CreateClientDto) {
    return this.clients.findOrCreate(dto);
  }

  @Get()
  list() {
    return this.clients.listAll();
  }

  @Get(':phone')
  find(@Param('phone') phone: string) {
    return this.clients.findByPhone(phone);
  }
}