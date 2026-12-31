import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Heading,
  Input,
  Label,
  PageHeader,
  Stack,
  Switch,
} from '@wtasnorg/ui';
import { useDriverStore } from '../stores/rideStore';
import type { DriverState, Location } from '../types';

const driverStateVariants: Record<
  DriverState,
  'success' | 'warning' | 'secondary'
> = {
  IDLE: 'success',
  ASSIGNED: 'warning',
  BUSY: 'warning',
  OFFLINE: 'secondary',
};

export function DriverApp() {
  const {
    driver,
    isOnline,
    login,
    logout,
    setOnline,
    acceptRide,
    rejectRide,
    availableRides,
    updateLocation,
  } = useDriverStore();
  const [name, setName] = useState('Driver 1');
  const [location, setLocation] = useState<Location>({ lat: 40.7128, lon: -74.006 });

  const handleLogin = () => {
    login(name, location);
  };

  const handleUpdateLocation = () => {
    updateLocation(location);
  };

  return (
    <Stack gap="lg">
      <PageHeader
        title="Driver App"
        description={
          driver
            ? `Signed in as ${driver.name}.`
            : 'Sign in with your starting location to receive ride offers.'
        }
        badge={
          driver ? (
            <Badge variant={isOnline ? 'success' : 'secondary'}>
              {isOnline ? 'Online' : 'Offline'}
            </Badge>
          ) : undefined
        }
      />

      {!driver ? (
        <Card>
          <CardHeader>
            <CardTitle>Driver login</CardTitle>
            <CardDescription>
              Create a driver session with your starting location.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Stack gap="default">
              <Stack gap="sm">
                <Label htmlFor="driver-name">Name</Label>
                <Input
                  id="driver-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Stack>
              <Stack gap="sm">
                <Label htmlFor="driver-lat">Location latitude</Label>
                <Input
                  id="driver-lat"
                  type="number"
                  step="any"
                  value={location.lat}
                  onChange={(e) =>
                    setLocation((l) => ({ ...l, lat: parseFloat(e.target.value) }))
                  }
                />
              </Stack>
              <Stack gap="sm">
                <Label htmlFor="driver-lon">Location longitude</Label>
                <Input
                  id="driver-lon"
                  type="number"
                  step="any"
                  value={location.lon}
                  onChange={(e) =>
                    setLocation((l) => ({ ...l, lon: parseFloat(e.target.value) }))
                  }
                />
              </Stack>
              <Button fullWidth priority="primary" onClick={handleLogin}>
                Login
              </Button>
            </Stack>
          </CardContent>
        </Card>
      ) : (
        <Stack gap="lg">
          <Card>
            <CardHeader>
              <Stack
                direction="horizontal"
                align="center"
                justify="between"
                gap="sm"
                wrap
              >
                <CardTitle>{driver.name}</CardTitle>
                <Badge variant={driverStateVariants[driver.state] ?? 'secondary'}>
                  {driver.state}
                </Badge>
              </Stack>
              <CardDescription>ID: {driver.id}</CardDescription>
            </CardHeader>
            <CardContent>
              <Stack gap="default">
                <Switch
                  checked={isOnline}
                  onCheckedChange={setOnline}
                  label="Available for rides"
                  description="Toggle to appear online or offline."
                />
                <Button
                  fullWidth
                  priority="secondary"
                  onClick={handleUpdateLocation}
                >
                  Update Location
                </Button>
              </Stack>
            </CardContent>
          </Card>

          <Stack gap="default">
            <Heading as="h2" size="xs">
              Available rides
            </Heading>
            {availableRides.length === 0 ? (
              <Card variant="outlined">
                <EmptyState
                  size="sm"
                  title="No ride offers"
                  description="Ride offers will appear here when they are dispatched to you."
                />
              </Card>
            ) : (
              availableRides.map((ride) => (
                <Card key={ride.id} variant="outlined">
                  <CardHeader>
                    <CardTitle>Ride {ride.id}</CardTitle>
                    <CardDescription>
                      From: {ride.pickup.lat}, {ride.pickup.lon}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Stack direction="horizontal" gap="sm">
                      <Button
                        className="flex-1"
                        priority="success"
                        onClick={() => acceptRide(ride.id)}
                      >
                        Accept
                      </Button>
                      <Button
                        className="flex-1"
                        priority="danger"
                        onClick={() => rejectRide(ride.id)}
                      >
                        Reject
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              ))
            )}
          </Stack>

          <Button fullWidth priority="secondary" onClick={logout}>
            Logout
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
