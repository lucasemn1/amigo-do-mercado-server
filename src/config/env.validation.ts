import { plainToInstance } from 'class-transformer';
import {
  IsIn,
  IsNumber,
  IsString,
  Max,
  Min,
  validateSync,
} from 'class-validator';

enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

class EnvironmentVariables {
  @IsIn(Object.values(Environment))
  NODE_ENV: Environment;

  @IsNumber()
  @Min(1)
  @Max(65535)
  PORT: number;

  @IsString()
  DATABASE_URL: string;
}

export function validate(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    const missing = errors
      .map(
        (error) =>
          `${error.property} (${Object.values(error.constraints ?? {}).join(', ')})`,
      )
      .join('; ');
    throw new Error(`Variáveis de ambiente inválidas ou ausentes: ${missing}`);
  }

  return validatedConfig;
}
