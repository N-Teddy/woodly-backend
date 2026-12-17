/**
 * Every route answers in one of these ways:
 * - reading: the record, or a list of records
 * - creating and updating: { message, data }
 * - deleting: { message }
 * - login: { message, token }
 * - any failure: { error: true, message }
 */
export class MessageDto {
  message!: string;
}

export class ErrorDto extends MessageDto {
  error!: true;
}
