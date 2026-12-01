import * as path from 'path'
import { createInstance } from 'i18next'
import * as postProcessor from 'i18next-sprintf-postprocessor'
import * as middleware from 'i18next-http-middleware'
import * as express from 'express'

const Backend = require('./backend')

/**
 * Module that enables i18n support for Express.js applications
 */
export default class I18Next {

  static enableFor (app: express.Express) {
    const i18next = createInstance()
    void i18next
      .use(Backend)
      .use(postProcessor)
      .use(middleware.LanguageDetector)
      .init({
        backend: {
          loadPath: path.join(__dirname, '../../locales/{{lng}}/{{ns}}.po')
        },
        detection: {
          order: ['querystring', 'cookie'],
          lookupQuerystring: 'lang',
          lookupCookie: 'lang',
          caches: ['cookie']
        },
        supportedLngs: ['en', 'cy'],
        fallbackLng: 'en',
        nsSeparator: false,
        keySeparator: false
      })

    app.use(middleware.handle(i18next))
    return i18next
  }
}
