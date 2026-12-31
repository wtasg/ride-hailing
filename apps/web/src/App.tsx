import { useState } from 'react';
import {
  Container,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ThemeProvider,
} from '@wtasnorg/ui';
import { RiderApp } from './components/RiderApp';
import { DriverApp } from './components/DriverApp';
import './index.css';

function App() {
  const [mode, setMode] = useState<'rider' | 'driver'>('rider');

  return (
    <ThemeProvider defaultTheme="system" className="min-h-screen">
      <Container size="sm" className="py-8">
        <Tabs
          value={mode}
          onValueChange={(value) => setMode(value as 'rider' | 'driver')}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="rider">Rider</TabsTrigger>
            <TabsTrigger value="driver">Driver</TabsTrigger>
          </TabsList>
          <TabsContent value="rider" className="mt-6">
            <RiderApp />
          </TabsContent>
          <TabsContent value="driver" className="mt-6">
            <DriverApp />
          </TabsContent>
        </Tabs>
      </Container>
    </ThemeProvider>
  );
}

export default App;
