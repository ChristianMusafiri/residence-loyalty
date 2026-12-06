import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { RewardsService } from './rewards.service';
import { CreateRewardDto } from './dto/create-reward.dto';

@Controller('rewards')
export class RewardsController {
  constructor(private readonly rewards: RewardsService) {}

  @Post()
  create(@Body() dto: CreateRewardDto) {
    return this.rewards.create(dto);
  }

  @Get()
  list(@Query('active') active?: string) {
    return this.rewards.findAll(active === 'true');
  }

  @Get(':id')
  find(@Param('id') id: string) {
    return this.rewards.findOne(id);
  }

  @Patch(':id/deactivate')
  deactivate(@Param('id') id: string) {
    return this.rewards.deactivate(id);
  }
}