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

export function PollClosingSoonEmail({ voterName, pollTitle, pollUrl, endAt }: Props) {
  return (
    <Html>
      <Head />
      <Preview>Last chance to vote — {pollTitle} closes in 24 hours</Preview>
      <Body style={{ backgroundColor: '#F8FAFC', fontFamily: 'Inter, sans-serif' }}>
        <Container style={{ maxWidth: '480px', margin: '40px auto', padding: '0 20px' }}>
          <Section style={{ backgroundColor: '#0F2B5B', borderRadius: '12px 12px 0 0', padding: '24px', textAlign: 'center' }}>
            <Heading style={{ color: '#FFFFFF', fontSize: '24px', margin: 0 }}>Vota</Heading>
          </Section>
          <Section style={{ backgroundColor: '#FFFFFF', borderRadius: '0 0 12px 12px', padding: '32px', border: '1px solid #E2E8F0', borderTop: 'none' }}>
            <Section style={{ backgroundColor: '#FEF9C3', borderRadius: '8px', padding: '12px 16px', marginBottom: '20px' }}>
              <Text style={{ color: '#854D0E', fontSize: '13px', fontWeight: 600, margin: 0 }}>
                ⏰ Closing in 24 hours
              </Text>
            </Section>
            <Heading style={{ fontSize: '20px', color: '#0F172A', fontWeight: 600 }}>
              Don&apos;t miss your chance to vote
            </Heading>
            <Text style={{ color: '#475569', fontSize: '15px', lineHeight: '1.6' }}>
              Hi {voterName}, the following poll closes soon. If you haven&apos;t voted yet, now is your last chance.
            </Text>
            <Text style={{ color: '#0F172A', fontSize: '17px', fontWeight: 600, margin: '4px 0 8px' }}>
              {pollTitle}
            </Text>
            <Text style={{ color: '#DC2626', fontSize: '13px', fontWeight: 600, margin: '0 0 16px' }}>
              Closes: {endAt}
            </Text>
            <Button
              href={pollUrl}
              style={{ backgroundColor: '#2563EB', color: '#FFFFFF', padding: '12px 28px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, textDecoration: 'none', display: 'inline-block' }}
            >
              Vote Before It Closes
            </Button>
            <Text style={{ color: '#94A3B8', fontSize: '12px', marginTop: '28px', lineHeight: '1.5' }}>
              If you have already voted, no action is needed. Results will be published after the poll closes.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}
