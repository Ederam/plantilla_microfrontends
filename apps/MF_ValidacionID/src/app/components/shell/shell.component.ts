import { CommonModule } from "@angular/common";
import { Component, inject, OnInit, OnDestroy } from "@angular/core";
import { ActivatedRoute, Router, RouterModule, NavigationEnd } from "@angular/router";
import { ValidacionService } from "../validacion/validacion.service";
import { filter, Subscription } from "rxjs";

@Component({
    selector: 'app-shell',
    templateUrl: './shell.component.html',
    styleUrl: './shell.component.scss',
    standalone: true,
    imports: [CommonModule, RouterModule],
})
export class ShellComponent implements OnInit, OnDestroy{

    pasos = [
        { numero: 1, ruta: '/validacion/seleccionActor'},
        { numero: 2, ruta: '/validacion/seleccionMedio'},
        { numero: 3, ruta: '/validacion/ingresoOtp'},
    ];

    pasoActual!: number;
    progressMap = [0, 284, 581];

    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private validacionService = inject(ValidacionService);
    
    private sub!:  Subscription;
    private routerSub!: Subscription;

    ngOnInit() {
        this.sub = this.validacionService.pasoActualObs().subscribe(paso => {
            console.log('Shellcomponent pasoActual (emitido)', paso);
            this.pasoActual = paso;
        });

        this.routerSub = this.router.events
            .pipe(
                filter((event): event is NavigationEnd => event instanceof NavigationEnd))
            .subscribe(event => {
                const path = event.url;
                if (path.includes('seleccionActor')) {
                    this.validacionService.setPaso(1);
                } else if (path.includes('seleccionMedio')) {
                    this.validacionService.setPaso(2);
                } else if (path.includes('ingresoOtp')) {
                    this.validacionService.setPaso(3);
                }
            });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
        this.routerSub.unsubscribe();
    }

    get progresoPx(): number {
        return this.progressMap[this.pasoActual - 1] || 0;
    }

    irAPaso(paso: number) {
        if (paso <= this.pasoActual) {
            this.validacionService.setPaso(paso);
            const ruta = this.pasos.find(p => p.numero === paso)?.ruta;
            if (ruta) {
                this.router.navigate([ruta]);
            }
        }
    }
}