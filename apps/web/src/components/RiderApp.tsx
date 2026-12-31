import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  PageHeader,
  Spinner,
  Stack,
  Text,
} from '@wtasnorg/ui';
import { useRideStore } from '../stores/rideStore';
import type { Location, RideStatus } from '../types';

const statusVariants: Record<
  RideStatus,
  'default' | 'secondary' | 'success' | 'warning' | 'destructive'
> = {
  REQUESTED: 'secondary',
  SEARCHING: 'warning',
  DRIVER_ASSIGNED: 'default',
  ACCEPTED: 'success',
  PICKUP: 'default',
  IN_PROGRESS: 'default',
  COMPLETED: 'success',
  CANCELLED: 'destructive',
};

export function RiderApp() {
  const { ride, connect, disconnect, requestRide, cancelRide } = useRideStore();
  const [pickup, setPickup] = useState<Location>({ lat: 40.7128, lon: -74.006 });
  const [dropoff, setDropoff] = useState<Location>({ lat: 40.7580, lon: -73.9855 });
  const [connected, setConnected] = useState(false);

  const handleConnect = () => {
    connect('rider-1');
    setConnected(true);
  };

  const handleRequestRide = () => {
    requestRide(pickup, dropoff);
  };

  return (
    <Stack gap="lg">
      <PageHeader
        title="Rider App"
        description="Connect, request a ride, and follow its status in real time."
        badge={
          <Badge variant={connected ? 'success' : 'secondary'}>
            {connected ? 'Connected' : 'Not connected'}
          </Badge>
        }
      />

      {!connected ? (
        <Card>
          <CardHeader>
            <CardTitle>Connect to the ride service</CardTitle>
            <CardDescription>Open a WebSocket session as rider-1.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button fullWidth priority="primary" onClick={handleConnect}>
              Connect
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Stack gap="lg">
          <Card>
            <CardHeader>
              <CardTitle>Request a ride</CardTitle>
              <CardDescription>Enter pickup and dropoff coordinates.</CardDescription>
            </CardHeader>
            <CardContent>
              <Stack gap="default">
                <Stack gap="sm">
                  <Label htmlFor="pickup-lat">Pickup latitude</Label>
                  <Input
                    id="pickup-lat"
                    type="number"
                    step="any"
                    value={pickup.lat}
                    onChange={(e) =>
                      setPickup((p) => ({ ...p, lat: parseFloat(e.target.value) }))
                    }
                  />
                </Stack>
                <Stack gap="sm">
                  <Label htmlFor="pickup-lon">Pickup longitude</Label>
                  <Input
                    id="pickup-lon"
                    type="number"
                    step="any"
                    value={pickup.lon}
                    onChange={(e) =>
                      setPickup((p) => ({ ...p, lon: parseFloat(e.target.value) }))
                    }
                  />
                </Stack>
                <Stack gap="sm">
                  <Label htmlFor="dropoff-lat">Dropoff latitude</Label>
                  <Input
                    id="dropoff-lat"
                    type="number"
                    step="any"
                    value={dropoff.lat}
                    onChange={(e) =>
                      setDropoff((d) => ({ ...d, lat: parseFloat(e.target.value) }))
                    }
                  />
                </Stack>
                <Stack gap="sm">
                  <Label htmlFor="dropoff-lon">Dropoff longitude</Label>
                  <Input
                    id="dropoff-lon"
                    type="number"
                    step="any"
                    value={dropoff.lon}
                    onChange={(e) =>
                      setDropoff((d) => ({ ...d, lon: parseFloat(e.target.value) }))
                    }
                  />
                </Stack>
                <Button fullWidth priority="success" onClick={handleRequestRide}>
                  Request Ride
                </Button>
              </Stack>
            </CardContent>
          </Card>

          {ride && (
            <Card>
              <CardHeader>
                <Stack
                  direction="horizontal"
                  align="center"
                  justify="between"
                  gap="sm"
                  wrap
                >
                  <CardTitle>Ride status</CardTitle>
                  <Stack direction="horizontal" align="center" gap="sm">
                    {ride.status === 'SEARCHING' && (
                      <Spinner size="sm" label="Searching for a driver" />
                    )}
                    <Badge variant={statusVariants[ride.status] ?? 'secondary'}>
                      {ride.status}
                    </Badge>
                  </Stack>
                </Stack>
                <CardDescription>Ride ID: {ride.id}</CardDescription>
              </CardHeader>
              <CardContent>
                <Stack gap="default">
                  {ride.driverId && (
                    <Text size="sm" color="muted">
                      Driver ID: {ride.driverId}
                    </Text>
                  )}
                  {(ride.status === 'SEARCHING' ||
                    ride.status === 'DRIVER_ASSIGNED') && (
                    <Button fullWidth priority="danger" onClick={cancelRide}>
                      Cancel Ride
                    </Button>
                  )}
                </Stack>
              </CardContent>
            </Card>
          )}

          <Button
            fullWidth
            priority="secondary"
            onClick={() => {
              disconnect();
              setConnected(false);
            }}
          >
            Disconnect
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
