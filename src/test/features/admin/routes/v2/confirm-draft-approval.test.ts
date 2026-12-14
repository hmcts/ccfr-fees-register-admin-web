import * as config from 'config'
import * as mock from 'nock'

import '../../../../routes/expectations'

import { Paths as AdminPaths } from 'admin/paths'

import { app } from '../../../../../main/app'

import * as feesServiceMock from '../../../../http-mocks/fees'
import * as idamServiceMock from '../../../../http-mocks/idam'

const cookieName: string = config.get<string>('session.cookieName')
const request = require('supertest')

describe('Rejected by Approver fees list page', () => {
  beforeEach(() => {
    mock.cleanAll()
  })

  describe('on GET', () => {
    it('should render Rejected by approver when fees-register returns data', async () => {
      feesServiceMock.resolveGetFees()
      idamServiceMock.resolveRetrieveUserFor(1, 'admin', 'admin')

      await request(app)
        .get(AdminPaths.confirmDraftApprovalV2.uri)
        .set('Cookie', `${cookieName}=JWT`)
        .expect(200)
    })
  })
  describe('on POST', () => {
    it('should use the validated fee code when redirecting after submission', async () => {
      feesServiceMock.resolveApprove('FEE002', 1, 'submit')
      feesServiceMock.resolveGetFees()
      await request(app)
        .post(AdminPaths.confirmDraftApprovalV2.uri)
        .query({ 'feeCode': 'https://evil.example' })
        .send({
          'feeCode': 'FEE002', 'version': 1, 'action': 'submit'
        })
        .set('Cookie', `${cookieName}=JWT`)
        .expect(302)
        .expect('Location', '/admin/v2/approval-request-confirmation?feeCode=FEE002')
    })

  })
})
