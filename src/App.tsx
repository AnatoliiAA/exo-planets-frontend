// src/App.tsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './src/components/ui/form';

import { Toaster, toast } from 'sonner';
import { Button } from './src/components/ui/button';
import { Input } from './src/components/ui/input';


const API_BASE_URL = 'https://exo-planets.onrender.com';



const formSchema = z.object({
  dec_deg: z.number().min(-90, "Declination must be between -90 and 90 degrees").max(90, "Declination must be between -90 and 90 degrees"),
  equilibrium_temperature_k: z.number().min(10, "Temperature must be at least 10 K").max(10000, "Temperature cannot exceed 10000 K"),
  insolation_flux_earth_flux: z.number().min(0, "Insolation flux cannot be negative").max(10000, "Insolation flux cannot exceed 10000 Earth flux"),
  orbital_period_days: z.number().min(0.1, "Orbital period must be at least 0.1 days").max(100000, "Orbital period cannot exceed 100000 days"),
  planet_radius_earth_radii: z.number().min(0.1, "Planet radius must be at least 0.1 Earth radii").max(30, "Planet radius cannot exceed 30 Earth radii"),
  ra_deg: z.number().min(0, "Right Ascension must be between 0 and 360 degrees").max(360, "Right Ascension must be between 0 and 360 degrees"),
  stellar_distance_pc: z.number().min(0.1, "Stellar distance must be at least 0.1 parsecs").max(1000, "Stellar distance cannot exceed 1000 parsecs"),
  stellar_effective_temperature_k: z.number().min(2000, "Stellar temperature must be at least 2000 K").max(50000, "Stellar temperature cannot exceed 50000 K"),
  stellar_logg: z.number().min(0, "Stellar surface gravity (logg) must be at least 0").max(5, "Stellar surface gravity (logg) cannot exceed 5"),
  stellar_radius_solar_radii: z.number().min(0.1, "Stellar radius must be at least 0.1 Solar radii").max(1000, "Stellar radius cannot exceed 1000 Solar radii"),
});

type FormData = z.infer<typeof formSchema>;

const defaultValues: FormData = {
  dec_deg: 0.5,
  equilibrium_temperature_k: 100.0,
  insolation_flux_earth_flux: 0.1,
  orbital_period_days: 100.0,
  planet_radius_earth_radii: 1.5,
  ra_deg: 0.5,
  stellar_distance_pc: 100.0,
  stellar_effective_temperature_k: 5000.0,
  stellar_logg: 4.0,
  stellar_radius_solar_radii: 1.0,
};

const fieldDescriptions: Record<keyof FormData, string> = {
  dec_deg: "The declination of the celestial body in degrees (ranging from -90 to +90).",
  equilibrium_temperature_k: "The equilibrium temperature of the planet in Kelvin.",
  insolation_flux_earth_flux: "The amount of stellar radiation incident on the planet, relative to Earth's insolation.",
  orbital_period_days: "The time it takes for the planet to complete one orbit around its star, in days.",
  planet_radius_earth_radii: "The radius of the planet, relative to Earth's radius.",
  ra_deg: "The Right Ascension of the celestial body in degrees (ranging from 0 to 360).",
  stellar_distance_pc: "The distance from Earth to the host star, in parsecs.",
  stellar_effective_temperature_k: "The effective temperature of the host star's photosphere, in Kelvin.",
  stellar_logg: "The logarithm of the surface gravity of the host star (log g), typically in cgs units.",
  stellar_radius_solar_radii: "The radius of the host star, relative to the Sun's radius.",
};

function App() {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  const [loading, setLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState<{
    prediction: string;
    is_exoplanet: boolean;
    confidence: number;
  } | null>(null);

  const onSubmit = async (values: FormData) => {
    setLoading(true);
    setPredictionResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values), // Send the validated form values
      });

      const data = await response.json();

      if (response.ok) {
        setPredictionResult(data);
        toast.success('Prediction Successful!', {
          description: `Predicted: ${data.prediction} with ${data.confidence}% confidence.`,
        });
      } else {
        const errorMessage = data.error || 'An unknown error occurred.';
        const errorDetails = data.details ? `\n${data.details.join('\n')}` : '';
        toast.error('Prediction Failed', {
          description: `${errorMessage}${errorDetails}`,
          duration: 7000,
        });
      }
    } catch (err: any) {
      toast.error('Network Error', {
        description: `Could not connect to the backend. ${err.message}.`,
        duration: 9000,
      });
    } finally {
      setLoading(false);
    }
  };

  // Helper to format feature names for display
  const formatFeatureName = (name: string) => {
    return name.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
      <Toaster richColors position="top-right" /> {/* Sonner Toaster */}
      <div className="w-full max-w-2xl bg-gray-800 p-8 rounded-lg shadow-xl border border-gray-700">
        <h1 className="text-4xl font-bold text-center text-teal-300 mb-6">Exoplanet Predictor</h1>
        <h2 className="text-xl font-bold text-center text-teal-100 mb-6">Beware that the backend is hosted on a free plan and may take a while to respond. (Up to 60 seconds for first request)</h2>
        <p className="text-center text-gray-400 mb-8">
          Enter the parameters below to predict if a celestial body is an exoplanet.
        </p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {Object.keys(defaultValues).map((key) => (
              <FormField
                key={key}
                control={form.control}
                name={key as keyof FormData}
                // @ts-ignore
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-300">{formatFeatureName(key)}:</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="any"
                        placeholder={formatFeatureName(key)}
                        {...field}
                        onChange={(e:any) => field.onChange(parseFloat(e.target.value))} 
                        className="bg-gray-700 border-gray-600 text-white focus:border-teal-400 focus-visible:ring-teal-300"
                      />
                    </FormControl>
                    {fieldDescriptions[key as keyof FormData] && (
                        <FormDescription className='text-gray-400'>{fieldDescriptions[key as keyof FormData]}</FormDescription>
                    )}
                    <FormMessage className="text-destructive-foreground text-sm text-red-500" />
                  </FormItem>
                )}
              />
            ))}
            <Button
              type="submit"
              className="w-full bg-teal-500 hover:bg-teal-600 text-gray-900 font-bold py-3 text-lg"
              disabled={loading}
            >
              {loading && <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
              {loading ? 'Predicting...' : 'Predict Exoplanet'}
            </Button>
          </form>
        </Form>

        {predictionResult && (
          <div
            className={`mt-8 p-6 rounded-lg text-center shadow-md ${
              predictionResult.is_exoplanet ? 'bg-green-600' : 'bg-blue-600'
            }`}
          >
            <h2 className="text-3xl font-bold mb-2 text-white">
              {predictionResult.prediction}
            </h2>
            <p className="text-xl text-white">
              Confidence: {predictionResult.confidence.toFixed(2)}%
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;