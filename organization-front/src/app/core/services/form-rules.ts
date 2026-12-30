import {
  FieldTree,
  PathKind,
  SchemaPath,
  SchemaPathRules,
  email,
  maxLength,
  minLength,
  pattern,
  required,
} from '@angular/forms/signals';
import { FIELD_LIMITS } from '../constants/field-limits';

type TextPath<TKind extends PathKind> = SchemaPath<string, SchemaPathRules.Supported, TKind>;

const tooLong = (limit: number) => ({ message: `Use no máximo ${limit} caracteres.` });

/** Obrigatório, sem valer só espaços (a API os remove) e com tamanho máximo. */
export function requiredText<TKind extends PathKind>(
  path: TextPath<TKind>,
  message: string,
  limit: number,
): void {
  required(path, { message });
  pattern(path, /\S/, { message });
  maxLength(path, limit, tooLong(limit));
}

export function emailAddress<TKind extends PathKind>(path: TextPath<TKind>): void {
  required(path, { message: 'Informe seu e-mail.' });
  email(path, { message: 'Digite um e-mail válido, como nome@exemplo.com.' });
  maxLength(path, FIELD_LIMITS.email, tooLong(FIELD_LIMITS.email));
}

export function newPassword<TKind extends PathKind>(path: TextPath<TKind>): void {
  required(path, { message: 'Informe a senha nova.' });
  minLength(path, FIELD_LIMITS.passwordMin, {
    message: `A senha precisa ter pelo menos ${FIELD_LIMITS.passwordMin} caracteres.`,
  });
  maxLength(path, FIELD_LIMITS.passwordMax, tooLong(FIELD_LIMITS.passwordMax));
}

/** Senha que já existe: só o limite que a API aceita. */
export function existingPassword<TKind extends PathKind>(
  path: TextPath<TKind>,
  message: string,
): void {
  required(path, { message });
  maxLength(path, FIELD_LIMITS.passwordMax, tooLong(FIELD_LIMITS.passwordMax));
}

/** Para `submission.onInvalid`: leva o foco ao primeiro campo com erro. */
export function focusFirstError<TModel>(form: FieldTree<TModel>): void {
  form().errorSummary()[0]?.fieldTree().focusBoundControl();
}
