import { Component } from '@angular/core';
import { ScreenBuilderComponent } from './components/screen-builder/screen-builder.component';
import { ExampleOneComponent } from './components/examples/example-one/example-one.component';
import { ExampleThreeComponent } from './components/examples/example-three/example-three.component';
import { ExampleTwoComponent } from './components/examples/example-two/example-two.component';
import { AvailableComponent } from './components/screen-builder/models/screen-layout.model';
import { ExampleFourComponent } from './components/examples/example-four/example-four.component';
import { ExampleFiveComponent } from './components/examples/example-five/example-five.component';

@Component({
  selector: 'app-root',
  imports: [ScreenBuilderComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  public availableComponents: AvailableComponent[] = [
    {
      pageKey: 'example-one',
      component: ExampleOneComponent,
      displayName: 'Exemplo 1',
    },
    {
      pageKey: 'example-two',
      component: ExampleTwoComponent,
      displayName: 'Exemplo 2',
    },
    {
      pageKey: 'example-three',
      component: ExampleThreeComponent,
      displayName: 'Exemplo 3',
    },
    {
      pageKey: 'example-four',
      component: ExampleFourComponent,
      displayName: 'Exemplo 4',
    },
    {
      pageKey: 'example-five',
      component: ExampleFiveComponent,
      displayName: 'Exemplo 5',
    },
  ];
}
