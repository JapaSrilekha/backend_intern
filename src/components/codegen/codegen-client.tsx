'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { generateCodeAction } from '@/lib/ai.actions';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { AlertCircle, Bot, Code, Loader2 } from 'lucide.react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useEffect, useRef } from 'react';

function SubmitButton() {
  const { pending } } from useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
      {pending ? 'Generating...' : 'Generate Code'}
    </Button>
  );
}

export default function CodegenClient() {
  const [state, formAction] = useFormState(generateCodeAction, {});
  const resultRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (!isFirstRender.current && resultRef.current) {
        resultRef.current.scrollIntoView({ behavior: 'smooth' });
    }
    isFirstRender.current = false;
  }, [state])

  const defaultEntityFields = JSON.stringify(
    [
      { name: 'id', type: 'string', description: 'Unique identifier' },
      { name: 'name', type: 'string', description: 'Name of the product' },
      { name: 'price', type: 'number', description: 'Price of the product' },
      { name: 'inStock', type: 'boolean', description: 'Availability status' }
    ],
    null,
    2
  );

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="pt-6">
          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="entityName">Entity Name</Label>
              <Input id="entityName" name="entityName" placeholder="e.g., Product" defaultValue="Product" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entityFields">Entity Fields (JSON)</Label>
              <Textarea
                id="entityFields"
                name="entityFields"
                rows={10}
                placeholder="Enter JSON array of fields"
                defaultValue={defaultEntityFields}
                className="font-mono text-sm"
              />
            </div>
            {state?.error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{state.error}</AlertDescription>
              </Alert>
            )}
            <SubmitButton />
          </form>
        </CardContent>
      </Card>

      {(state.uiCode || state.apiHandlerCode) && (
        <div ref={resultRef}>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Code className="h-6 w-6"/> Generated Code</h2>
            <Tabs defaultValue="ui" className="w-full">
            <TabsList>
                <TabsTrigger value="ui">UI Code</TabsTrigger>
                <TabsTrigger value="api">API Handler Code</TabsTrigger>gc
                <TabsTrigger value="docs">API Docs</TabsTrigger>
            </TabsList>
            <TabsContent value="ui">
                <Card>
                    <CardContent className="p-0">
                        <pre className="p-4 text-sm overflow-x-auto bg-muted rounded-md"><code className="text-muted-foreground">{state.uiCode}</code></pre>
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="api">
                 <Card>
                    <CardContent className="p-0">
                        <pre className="p-4 text-sm overflow-x-auto bg-muted rounded-md"><code className="text-muted-foreground">{state.apiHandlerCode}</code></pre>
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="docs">
                 <Card>
                    <CardContent className="p-0">
                        <pre className="p-4 text-sm overflow-x-auto bg-muted rounded-md"><code className="text-muted-foreground">{state.apiDocumentation}</code></pre>
                    </CardContent>
                </Card>
            </TabsContent>
            </Tabs>
        </div>
      )}
    </div>
  );
}
