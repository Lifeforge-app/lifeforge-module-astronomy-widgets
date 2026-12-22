import { useQuery } from '@tanstack/react-query'
import {
  APIProvider,
  AdvancedMarker,
  Map,
  Polygon,
  Polyline
} from '@vis.gl/react-google-maps'

import { type InferOutput } from '@lifeforge/api'
import {
  Box,
  EmptyStateScreen,
  Image,
  WithQuery,
  usePersonalization
} from '@lifeforge/ui'

import { MapErrorBoundary } from '@/components/MapErrorBoundary'
import { MapReady } from '@/components/MapReady'
import { forgeAPI } from '@/manifest'

function ISSMap({
  data
}: {
  data: InferOutput<typeof forgeAPI.iss.get>
}) {
  const { derivedTheme } = usePersonalization()

  const googleMapAPIKeyQuery = useQuery(
    forgeAPI.getAPIKeys({ keyId: 'gcloud' }).queryOptions({ retry: false })
  )

  return (
    <WithQuery query={googleMapAPIKeyQuery} showRetryButton={false}>
      {googleMapAPIKey =>
        googleMapAPIKey ? (
          <MapErrorBoundary
            fallback={
              <Box height="12rem" r="md" width="100%">
                <EmptyStateScreen
                  smaller
                  icon="tabler:map-off"
                  message={{ id: 'mapUnavailable', tKey: 'widgets' }}
                />
              </Box>
            }
          >
            <Box overflow="hidden" r="md">
              <APIProvider apiKey={googleMapAPIKey}>
                <Box height="12rem" r="md" width="100%">
                  <Map
                    colorScheme={derivedTheme === 'dark' ? 'DARK' : 'LIGHT'}
                    defaultCenter={{
                      lat: data.status.latitude,
                      lng: data.status.longitude
                    }}
                    defaultZoom={1}
                    mapId="ISSTracker"
                    mapTypeId="satellite"
                  >
                    <MapReady>
                      <AdvancedMarker
                        position={{
                          lat: data.status.latitude,
                          lng: data.status.longitude
                        }}
                      >
                        <Image
                          alt="ISS"
                          fallbackIcon={null}
                          height="3em"
                          src="https://upload.wikimedia.org/wikipedia/commons/f/f2/ISS_spacecraft_model_1.png"
                          width="3em"
                        />
                      </AdvancedMarker>

                      {data.terminator.length > 0 && (
                        <Polygon
                          options={{
                            fillColor: '#000000',
                            fillOpacity: 0.5,
                            strokeColor: '#FFD700',
                            strokeOpacity: 0.6,
                            strokeWeight: 1
                          }}
                          paths={[data.terminator]}
                        />
                      )}
                      {data.positions.length > 0 && (
                        <Polyline
                          options={{
                            geodesic: true,
                            strokeColor: '#FF5722',
                            strokeOpacity: 0.6,
                            strokeWeight: 2
                          }}
                          path={data.positions}
                        />
                      )}
                    </MapReady>
                  </Map>
                </Box>
              </APIProvider>
            </Box>
          </MapErrorBoundary>
        ) : (
          <EmptyStateScreen
            smaller
            icon="tabler:map-off"
            message={{ id: 'mapKey', tKey: 'widgets.iss' }}
          />
        )
      }
    </WithQuery>
  )
}

export default ISSMap
