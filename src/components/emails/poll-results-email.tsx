import {
  Html, Head, Preview, Body, Container,
  Section, Heading, Text, Button,
} from '@react-email/components'
import * as React from 'react'

interface Props {
  voterName:   string
  pollTitle:   string
  resultsUrl:  string
  totalVotes:  number
}

export function PollResultsEmail({ voterName, pollTitle, resultsUrl, totalVotes }: Props) {
  return (
    <Html>
      <Head />
      <Preview>Results are live for: {pollTitle}</Preview>
      <Body style={{ backgroundColor: '#F8FAFC', fontFamily: 'Inter, sans-serif' }}>
        <Container style={{ maxWidth: '480px', margin: '40px auto', padding: '0 20px' }}>
          <Section style={{ backgroundColor: '#0F2B5B', borderRadius: '12px 12px 0 0', padding: '24px', textAlign: 'center' }}>
            <Heading style={{ color: '#FFFFFF', fontSize: '24px', margin: 0 }}>Vota</Heading>
          </Section>
          <Section style={{ backgroundColor: '#FFFFFF', borderRadius: '0 0 12px 12px', padding: '32px', border: '1px solid #E2E8F0', borderTop: 'none' }}>
            <Section style={{ backgroundColor: '#F0FDF4', borderRadius: '8px', padding: '12px 16px', marginBottom: '20px' }}>
              <Text style={{ color: '#15803D', fontSize: '13px', fontWeight: 600, margin: 0 }}>
                ✅ Results are now live
              </Text>
            </Section>
            <Heading style={{ fontSize: '20px', color: '#0F172A', fontWeight: 600 }}>
              Poll results are ready
            </Heading>
            <Text style={{ color: '#475569', fontSize: '15px', lineHeight: '1.6' }}>
              Hi {voterName}, the results for the following poll have been published:
            </Text>
            <Text style={{ color: '#0F172A', fontSize: '17px', fontWeight: 600, margin: '4px 0 8px' }}>
              {pollTitle}
            </Text>
            <Text style={{ color: '#475569', fontSize: '13px', margin: '0 0 20px' }}>
              {totalVotes.toLocaleString()} vote{totalVotes !== 1 ? 's' : ''} were cast in total.
            </Text>
            <Button
              href={resultsUrl}
              style={{ backgroundColor: '#2563EB', color: '#FFFFFF', padding: '12px 28px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, textDecoration: 'none', display: 'inline-block' }}
            >
              View Results
            </Button>
            <Text style={{ color: '#94A3B8', fontSize: '12px', marginTop: '28px', lineHeight: '1.5' }}>
              Results are final. Thank you for participating in this poll.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}
