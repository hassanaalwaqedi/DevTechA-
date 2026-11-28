import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
import { mkdir,writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
registerHooks({resolve(s,c,n){if(s==='server-only')return {url:'data:text/javascript,',shortCircuit:true};if(s.startsWith('@/'))return n(pathToFileURL(resolve(s.slice(2)+'.ts')).href,c);if(['next/headers','next/navigation','next/server'].includes(s))return n(s+'.js',c);return n(s,c)}});
const {brandEmail}=await import('../lib/email/brand.ts');
const {renderInterviewTemplatePreview}=await import('../lib/interviews/email-templates.ts');
const {buildRecruitmentEmail}=await import('../lib/recruitment/email-templates.ts');
const {buildRecruitmentAcknowledgmentEmail,buildEmployeeInvitationEmail}=await import('../lib/email-templates.ts');
const output='docs/brand-v2/previews';await mkdir(output,{recursive:true});let count=0;
async function check(name,html){assert.ok(html.includes('https://hirzexa.com/brand/v2/hirzexa-email.png'));assert.ok(html.includes('/privacy'));assert.ok(html.includes('/terms'));assert.equal(brandEmail(html),html);assert.ok(!html.includes('/brand/hirzexa-mark.png'));for(const [,style] of html.matchAll(/style="([^"]*)"/g)){for(const [,hex] of style.matchAll(/#([a-f\d]{6})\b/gi))assert.ok(hex.slice(0,2).toLowerCase()===hex.slice(2,4).toLowerCase()&&hex.slice(2,4).toLowerCase()===hex.slice(4,6).toLowerCase(),hex);}await writeFile(`${output}/${name}.html`,html);count++;}
for(const locale of ['en','ar']){
 for(const kind of ['invitation','confirmation','reminder','rescheduled','canceled','expired']){const mail=renderInterviewTemplatePreview({kind,locale,candidateEmail:'candidate@example.test'});await check(`interview-${kind}-${locale}`,mail.html);}
 for(const messageType of ['application_thank_you','general_recruitment','interview_invitation','interview_follow_up','request_info','application_update','custom']){const result=buildRecruitmentEmail({recipientEmail:'candidate@example.test',recipientName:'Sample Candidate',messageType,subject:'Sample correspondence',bodyMarkdown:'Thank you for your interest. **Sample message only.**',locale});await check(`recruitment-${messageType}-${locale}`,result.template.html);}
 await check(`application-${locale}`,buildRecruitmentAcknowledgmentEmail({reference:'SAMPLE-001',candidateName:'Sample Candidate',candidateEmail:'candidate@example.test',jobTitle:'Engineer',locale}).html);
}
await check('employee-invitation',buildEmployeeInvitationEmail({employeeName:'Sample Employee',employeeEmail:'employee@example.test',roleLabel:'Employee',department:'Engineering',invitedByName:'Sample Admin',activationUrl:'https://hirzexa.com/admin/activate?token=sample-not-valid',expiresAt:'2026-12-05T12:00:00Z',publicBaseUrl:'https://hirzexa.com'}).html);
const raw='<div style="color:#1050ff">Text #1050ff <a href="https://example.test/?color=%231050ff">Review</a></div>';const branded=brandEmail(raw);assert.ok(branded.includes('Text #1050ff'));assert.ok(branded.includes('https://example.test/?color=%231050ff'));
await writeFile('docs/brand-v2/test-results.json',JSON.stringify({previewChecks:count,idempotency:true,bodyTextAndLinksPreserved:true,noEmailsSent:true},null,2));console.log(`${count} email previews passed; no emails sent.`);
