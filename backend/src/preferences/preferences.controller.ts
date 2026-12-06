import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { PreferencesService } from './preferences.service';
import { UpsertPreferencesDto } from './dto/upsert-preferences.dto';

@Controller()
export class PreferencesController {
  constructor(private readonly prefs: PreferencesService) {}

  @Put('clients/:phone/preferences')
  upsert(@Param('phone') phone: string, @Body() dto: UpsertPreferencesDto) {
    return this.prefs.upsert(phone, dto);
  }

  @Get('clients/:phone/preferences')
  find(@Param('phone') phone: string) {
    return this.prefs.find(phone);
  }

  @Get('clients/:phone/preferences/history')
  history(@Param('phone') phone: string) {
    return this.prefs.history(phone);
  }

  @Get('preferences/chef-view')
  chefView() {
    return this.prefs.chefView();
  }
}