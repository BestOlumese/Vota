import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import * as React from 'react'

interface Props {
  name: string
  verifyUrl: string
}

export function VerificationEmail({ name, verifyUrl }: Props) {
  return (
    <Html>
      <Head />
      <Preview>Verify your Vota account to start voting</Preview>
      <Body style={{ backgroundColor: '#F8FAFC', fontFamily: 'Inter, sans-serif' }}>
        <Container style={{ maxWidth: '480px', margin: '40px auto', padding: '0 20px' }}>
          <Section
            style={{
              backgroundColor: '#0F2B5B',
              borderRadius: '12px 12px 0 0',
              padding: '24px',
              textAlign: 'center',
            }}
          >
            <Heading style={{ color: '#FFFFFF', fontSize: '24px', margin: 0 }}>
              Vota
            </Heading>
          </Section>
          <Section
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '0 0 12px 12px',
              padding: '32px',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
            }}
          >
            <Heading style={{ fontSize: '20px', color: '#0F172A', fontWeight: 600 }}>
              Verify your email address
            </Heading>
            <Text style={{ color: '#475569', fontSize: '15px', lineHeight: '1.6' }}>
              Hi {name}, please verify your email address to activate your Vota account
              and start participating in polls.
            </Text>
            <Button
              href={verifyUrl}
              style={{
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                padding: '12px 24px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                textDecoration: 'none',
                display: 'inline-block',
                marginTop: '8px',
              }}
            >
              Verify Email Address
            </Button>
            <Text style={{ color: '#94A3B8', fontSize: '12px', marginTop: '24px' }}>
              This link expires in 24 hours. If you did not create a Vota account,
              ignore this email.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}
