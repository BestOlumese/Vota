import {
  Html, Head, Preview, Body, Container,
  Section, Heading, Text, Button,
} from '@react-email/components'
import * as React from 'react'

interface Props {
  voterName: string
  pollTitle: string
  pollUrl:   string
  endAt:     string
}

export function PollOpenedEmail({ voterName, pollTitle, pollUrl, endAt }: Props) {
  return (
    <Html>
      <Head />
      <Preview>New poll open: {pollTitle}</Preview>
      <Body style={{ backgroundColor: '#F8FAFC', fontFamily: 'Inter, sans-serif' }}>
        <Container style={{ maxWidth: '480px', margin: '40px auto', padding: '0 20px' }}>
          <Section style={{ backgroundColor: '#0F2B5B', borderRadius: '12px 12px 0 0', padding: '24px', textAlign: 'center' }}>
            <Heading style={{ color: '#FFFFFF', fontSize: '24px', margin: 0 }}>Vota</Heading>
          </Section>
          <Section style={{ backgroundColor: '#FFFFFF', borderRadius: '0 0 12px 12px', padding: '32px', border: '1px solid #E2E8F0', borderTop: 'none' }}>
            <Heading style={{ fontSize: '20px', color: '#0F172A', fontWeight: 600 }}>
              A new poll is open for voting
            </Heading>
            <Text style={{ color: '#475569', fontSize: '15px', lineHeight: '1.6' }}>
              Hi {voterName}, you are invited to vote in:
            </Text>
            <Text style={{ color: '#0F172A', fontSize: '17px', fontWeight: 600, margin: '4px 0 16px' }}>
              {pollTitle}
            </Text>
            <Text style={{ color: '#475569', fontSize: '13px', margin: '0 0 8px' }}>
              Voting closes: <strong>{endAt}</strong>
            </Text>
            <Button
              href={pollUrl}
              style={{ backgroundColor: '#2563EB', color: '#FFFFFF', padding: '12px 28px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, textDecoration: 'none', display: 'inline-block', marginTop: '8px' }}
            >
              Cast Your Vote
            </Button>
            <Text style={{ color: '#94A3B8', fontSize: '12px', marginTop: '28px', lineHeight: '1.5' }}>
              You are receiving this because you have a verified Vota account.
              Your vote is anonymous and final once submitted.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}
