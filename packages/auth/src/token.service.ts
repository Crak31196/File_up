export class TokenService {
  createAccessToken(subject: string): string {
    return `access.${subject}.token`;
  }
}
