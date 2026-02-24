const env = require("./env");

module.exports = {
  port: env.port,
  dbUri: env.dbUri,
  jwtSecret: env.jwtSecret,
  jwtExpiresIn: env.jwtExpiresIn,
  emailJwtSecret: env.emailJwtSecret,
  frontendUrl: env.frontendUrl,
  smtpHost: env.smtpHost,
  smtpPort: env.smtpPort,
  smtpUser: env.smtpUser,
  smtpPassword: env.smtpPassword,
  smtpSecure: env.smtpSecure,
  smtpFromName: env.smtpFromName,
  smtpService: env.smtpService,
  cloudName: env.cloudName,
  cloudinaryApikey: env.cloudinaryApikey,
  cloudinaryApiSecret:env.cloudinaryApiSecret,
  googleClientID: env.googleClientID,
  googleClientSecret: env.googleClientSecret,
  facebookAppID: env.facebookAppID,
  facebookAppSecret: env.facebookAppSecret,
};
