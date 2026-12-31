import { ApiProperty } from '@nestjs/swagger';
import { BillResponseDto } from '../../bills/dto/bill-response.dto.js';
import type { Summary } from '../summary.service.js';

export class StatusTotalsDto {
  @ApiProperty({ description: 'Centavos pagos' })
  paid: number;

  @ApiProperty({ description: 'Centavos a vencer' })
  pending: number;

  @ApiProperty({ description: 'Centavos atrasados' })
  overdue: number;
}

export class MonthTotalDto {
  @ApiProperty({ example: '2027-01', description: 'Mês, `AAAA-MM`' })
  month: string;

  @ApiProperty({ description: 'Total em centavos' })
  cents: number;
}

export class SummaryResponseDto {
  @ApiProperty({ example: '2027-01', description: 'Mês atual, `AAAA-MM`' })
  month: string;

  @ApiProperty({ description: 'Total do mês em centavos' })
  totalCents: number;

  @ApiProperty({ type: () => StatusTotalsDto })
  totals: StatusTotalsDto;

  @ApiProperty({
    type: () => [MonthTotalDto],
    description: 'Do mês mais antigo ao atual',
  })
  history: MonthTotalDto[];

  @ApiProperty({
    type: () => [BillResponseDto],
    description: 'As atrasadas mais antigas, até 5',
  })
  overdue: BillResponseDto[];

  @ApiProperty({ description: 'Quantas contas atrasadas existem no período' })
  overdueCount: number;

  @ApiProperty({ type: () => [BillResponseDto] })
  upcoming: BillResponseDto[];

  static from({ overdue, upcoming, ...summary }: Summary): SummaryResponseDto {
    return {
      ...summary,
      overdue: overdue.map((bill) => BillResponseDto.from(bill)),
      upcoming: upcoming.map((bill) => BillResponseDto.from(bill)),
    };
  }
}
