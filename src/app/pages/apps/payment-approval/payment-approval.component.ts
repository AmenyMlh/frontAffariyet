import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { Agency } from 'src/app/core/models/agency.model';
import { Payment } from 'src/app/core/models/payment.model';
import { Subscription } from 'src/app/core/models/subscription.model';
import { User } from 'src/app/core/models/user.model';
import { PaymentService } from 'src/app/core/services/payment.service';
import { SubscriptionService } from 'src/app/core/services/subscription.service';
import { UserService } from 'src/app/core/services/user.service';

@Component({
  selector: 'app-payment-approval',
  templateUrl: './payment-approval.component.html',
  styleUrls: ['./payment-approval.component.scss']
})
export class PaymentApprovalComponent implements OnInit {
  payments: Payment[] = [];
  users: User[] = [];
  selectedPayment: Payment | null = null;
  selectedSubscription: Subscription | null = null;
  userId: any;
  service = { searchTerm: '', page: 1, pageSize: 10, startIndex: 1, endIndex: 10 };
  totalRecords: number = 0;
  page: any = 1;
  pageSize: any = 3;
  startIndex: number = 0;
  endIndex: number = 3;  
  deleteId: any;
  searchTerm = '';

  constructor(private userService: UserService, private modalService: NgbModal, private subscriptionService: SubscriptionService,
    private paymentService: PaymentService, private toastr: ToastrService) {}

  ngOnInit(): void {
    this.loadUnapprovedPayments();
  }

  loadUnapprovedPayments(): void {
    this.paymentService.getUnapprovedPayments().subscribe(data => {
      this.payments = data;
    });
  }
  approvePayment(paymentId: number | undefined): void {
  if (paymentId === undefined) {
    this.toastr.error('ID de paiement non défini', 'Erreur');
    return;
  }

  this.paymentService.approvePayment(paymentId).subscribe(
    (response: string) => {
      console.log(response);
      this.toastr.success('Le paiement a été approuvé avec succès.', 'Succès');
      this.loadUnapprovedPayments();
      this.close();
    },
    (error) => {
      console.error(error);
      this.toastr.error('Erreur lors de l\'approbation du paiement.', 'Erreur');
    }
  );
}
  
  openDetailsModal(payment: Payment, content: any): void {
    console.log('Paiement sélectionné:', payment.attachment);
    this.selectedPayment = payment;
    console.log(this.selectedPayment.paymentId)
        if (this.selectedPayment && this.selectedPayment.subscriptionId) {
      this.subscriptionService.getSubscriptionById(this.selectedPayment.subscriptionId).subscribe(
        (subscription: Subscription) => {
          this.selectedSubscription = subscription;
          this.modalService.open(content, { size: 'lg' });
        },
        (error) => {
          console.error('Error fetching subscription:', error);
        }
      );
    } else {
      console.error('Subscription ID is null or undefined', this.selectedPayment);
    }
  }  
  
  close(): void {
    this.modalService.dismissAll();
  }
  
  getFileType(url: string): string {
    const extension = url.split('.').pop()?.toLowerCase();
    if (!extension) return 'unknown';
  
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(extension)) {
      return 'image';
    } else if (extension === 'pdf') {
      return 'pdf';
    } else {
      return 'other';
    }
  }
  
  
}
