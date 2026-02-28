import { Card, CardHeader, CardTitle } from '#/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/login/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <main className='fixed inset-0 flex items-center justify-center'>
    <Tabs className={'flex flex-col'}>
      <TabsList>
        <TabsTrigger value="login">Log in</TabsTrigger>
        <TabsTrigger value="signup">Sign up</TabsTrigger>
      </TabsList>
      <TabsContent value="login">
        <Card className='w-md'>
          <CardHeader>
            <CardTitle>Log in</CardTitle>
          </CardHeader>
        </Card>
      </TabsContent>
      <TabsContent value="signup">
        <Card className='w-md'>
          <CardHeader>
            <CardTitle>Sign up</CardTitle>
          </CardHeader>
        </Card>
      </TabsContent>
    </Tabs>
  </main>
}
