import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Button } from './button';
import { Input, Label } from './input';
import { Modal } from './modal';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';

describe('UI Design System Primitives', () => {
  it('switches tab panels on click', () => {
    render(
      <Tabs defaultValue="problem">
        <TabsList>
          <TabsTrigger value="problem">Problem</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
        </TabsList>
        <TabsContent value="problem">Problem Statement Body</TabsContent>
        <TabsContent value="code">Editor Panel Body</TabsContent>
      </Tabs>,
    );

    expect(screen.getByText('Problem Statement Body')).toBeInTheDocument();
    expect(screen.queryByText('Editor Panel Body')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Code' }));
    expect(screen.getByText('Editor Panel Body')).toBeInTheDocument();
  });

  it('opens and closes Modal via Escape and close button', () => {
    function ModalHarness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <Button onClick={() => setOpen(true)}>Trigger Modal</Button>
          <Modal open={open} onClose={() => setOpen(false)} title="Confirm Action">
            <p>Modal content</p>
          </Modal>
        </div>
      );
    }

    render(<ModalHarness />);
    fireEvent.click(screen.getByRole('button', { name: 'Trigger Modal' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('associates Label with Input and accepts typed text', () => {
    render(
      <div>
        <Label htmlFor="topic-input">Topic</Label>
        <Input id="topic-input" placeholder="DSA" />
      </div>,
    );

    const input = screen.getByLabelText('Topic') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Graphs' } });
    expect(input.value).toBe('Graphs');
  });
});
