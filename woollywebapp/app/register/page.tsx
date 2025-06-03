"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import {
  Box,
  TextInput,
  PasswordInput,
  Button,
  Paper,
  Title,
  Container,
  Stack,
  Group,
  Text
} from '@mantine/core';
import { notifications } from '@mantine/notifications';

const supabase = createClient();

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    

    if (error) {
      notifications.show({
        title: 'Registration Failed',
        message: error.message,
        color: 'red',
      });
    } else {
      notifications.show({
        title: 'Registration Successful',
        message: 'Check your email to confirm.',
        color: 'green',
      });
      router.push('/login');
    }

    setLoading(false);
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center">Create an Account</Title>
      <Text color="dimmed" size="sm" ta="center" mt={5}>
        Register to use the app
      </Text>

      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <Stack>
          <TextInput
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.currentTarget.value)}
            required
          />
          <PasswordInput
            label="Password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
            required
          />
        </Stack>

        <Group justify="apart" mt="lg">
          <Text size="sm" color="dimmed">
            Already have an account?
          </Text>
          <Button
            variant="subtle"
            onClick={() => router.push('/login')}
          >
            Login
          </Button>
        </Group>

        <Button
          fullWidth
          mt="xl"
          onClick={handleRegister}
          loading={loading}
        >
          Register
        </Button>
      </Paper>
    </Container>
  );
}
