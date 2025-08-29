import { Component, OnInit } from '@angular/core';
import { PropertyService } from 'src/app/core/services/property.service';
import { getAgencyIdFromToken, isUserActiveFromToken } from 'src/app/core/utils/jwt-helper';
import { ApexNonAxisChartSeries, ApexChart, ApexResponsive } from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  responsive: ApexResponsive[];
  colors?: string[];
};

@Component({
  selector: 'app-dashboard-agency',
  templateUrl: './dashboard-agency.component.html',
  styleUrls: ['./dashboard-agency.component.scss']
})
export class DashboardAgencyComponent implements OnInit {
  agencyId = getAgencyIdFromToken();
  totalProperties = 0;
  isActive: boolean = false;

  typeStats: Record<string, number> = {};
  statusStats: Record<string, number> = {};
  displayTotalProperties = 0;
  public typeChartOptions: ChartOptions = {
    series: [],
    chart: {
      type: 'pie',
      height: 350
    },
    labels: [],
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: { width: 300 },
          legend: { position: 'bottom' }
        }
      }
    ]
  };

  public statusChartOptions: ChartOptions = {
    series: [],
    chart: {
      type: 'pie',
      height: 350
    },
    labels: [],
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: { width: 300 },
          legend: { position: 'bottom' }
        }
      }
    ]
  };

  constructor(private propertyService: PropertyService) { }

  ngOnInit(): void {
    this.isActive = isUserActiveFromToken();
    this.loadStats();
  }

  loadStats(): void {
    this.propertyService.getTotalProperties(this.agencyId).subscribe(data => {
      this.totalProperties = data;
      this.animateCountUp(this.totalProperties, 'displayTotalProperties');
    });

    this.propertyService.getPropertiesByType(this.agencyId).subscribe(data => {
      this.typeStats = data;
      this.prepareTypeChart();
    });

    this.propertyService.getPropertiesByStatus(this.agencyId).subscribe(data => {
      this.statusStats = data;
      this.prepareStatusChart();
    });
  }

  prepareTypeChart(): void {
    this.typeChartOptions = {
      series: Object.values(this.typeStats),
      chart: {
        type: 'pie',
        height: 350
      },
      labels: Object.keys(this.typeStats),
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: { width: 300 },
            legend: { position: 'bottom' }
          }
        }
      ],
      colors: ['#0d6efd', '#6c757d', '#198754', '#ffc107', '#dc3545'] // bleu primaire, gris, vert, jaune, rouge
    };
  }

  prepareStatusChart(): void {
    this.statusChartOptions = {
      series: Object.values(this.statusStats),
      chart: {
        type: 'pie',
        height: 350
      },
      labels: Object.keys(this.statusStats),
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: { width: 300 },
            legend: { position: 'bottom' }
          }
        }
      ],
      colors: ['#198754', '#dc3545', '#0d6efd'] // vert, rouge, bleu
    };
  }
  animateCountUp(target: number, property: 'displayTotalProperties'): void {
  const duration = 1000;
  const frameRate = 20;
  const totalFrames = duration / frameRate;
  let frame = 0;

  const counter = setInterval(() => {
    frame++;
    const progress = frame / totalFrames;
    const value = Math.round(target * progress);
    this[property] = value;

    if (frame === totalFrames) {
      clearInterval(counter);
      this[property] = target;
    }
  }, frameRate);
}
}
