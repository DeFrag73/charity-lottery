export interface Prize {
  place?: number;
  name: string;
  note?: string;
  image: string;
  /** Опис, який розгортається на квитку. */
  description?: string;
}
