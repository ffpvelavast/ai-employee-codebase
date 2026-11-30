<!-- ==========================================================================
     ASAP AI - AGENT SURVEY SCRIPT
     File: src/gohighlevel/survey-branching.js
     
     Instructions:
     - In GHL Page Builder: Settings -> Tracking Code -> Footer Code
     - Wraps in <script> tags and runs dynamically on your GHL Native Form.
     
     Features:
     1. Strict "Select up to 2" limitation on Q4 and Q5:
        - When 2 checkboxes are selected, all remaining unchecked checkboxes
          in that question are automatically disabled and visually muted.
     2. Strict Validation & Submission Guard on Full Name, Email, and Phone:
        - When "Yes, contact me" is chosen -> Full Name, Email, and WhatsApp Phone
          are shown. Form submission is STRICTLY INTERCEPTED: if any of the 3 fields
          are blank or invalid, custom visible error messages appear beneath the field,
          the card turns red, and the page scrolls smoothly to the error.
        - When "No thanks" is chosen -> All 3 contact fields are completely hidden,
          errors are cleared, and the form submits without hindrance.
     3. Fixes phone input padding (48px padding-left).
     4. Post-submission GHL height bug fix and auto-scroll to confirmation.
     ========================================================================== -->

<script>
(function() {
  /* ==========================================================================
     1. CONDITIONAL CONTACT FIELDS WITH STRICT CLIENT-SIDE VALIDATION & ERRORS
     ========================================================================== */
  function setupConditionalContactFields() {
    const nameWrapper = document.getElementById('el_TBmPjtzVGVSPNqxYpBuQ_full_name_16') ||
      document.querySelector('[id*="_full_name_"], .form-field-wrapper:has(input[name="full_name"])');
    const emailWrapper = document.getElementById('el_TBmPjtzVGVSPNqxYpBuQ_email_17') ||
      document.querySelector('[id*="_email_"], .form-field-wrapper:has(input[name="email"])');
    const phoneWrapper = document.getElementById('el_TBmPjtzVGVSPNqxYpBuQ_phone_18') ||
      document.querySelector('[id*="_phone_"], .form-field-wrapper:has(input[name="phone"])');

    const nameInput = document.querySelector('input[name="full_name"]');
    const emailInput = document.querySelector('input[name="email"]');
    const phoneInput = document.querySelector('input[name="phone"]');

    // Q16 radios
    const q16Radios = document.querySelectorAll(
      'input[type="radio"][name*="L1d7qLxes0ruomCFczpY"], #el_TBmPjtzVGVSPNqxYpBuQ_L1d7qLxes0ruomCFczpY_15 input[type="radio"]'
    );

    if (!q16Radios.length) return;

    // Apply exact 48px padding to phone input
    if (phoneInput) {
      phoneInput.style.setProperty('padding-left', '48px', 'important');
    }

    // Helper: Manage error messages directly in the DOM
    function setError(input, wrapper, message) {
      if (!wrapper) return;
      wrapper.classList.add('has-error');
      let err = wrapper.querySelector('.asap-field-error');
      if (!err) {
        err = document.createElement('div');
        err.className = 'asap-field-error text-danger';
        err.style.color = '#e52e2e';
        err.style.fontSize = '13.5px';
        err.style.fontWeight = '600';
        err.style.marginTop = '8px';
        wrapper.appendChild(err);
      }
      err.textContent = message;
      err.style.display = 'block';
    }

    function clearError(input, wrapper) {
      if (!wrapper) return;
      wrapper.classList.remove('has-error');
      const err = wrapper.querySelector('.asap-field-error');
      if (err) {
        err.textContent = '';
        err.style.display = 'none';
      }
    }

    // Helper: Ensure the asterisk stays strictly inline beside the label text
    function ensureInlineAsterisk(wrapper) {
      if (!wrapper) return;
      const label = wrapper.querySelector('label');
      if (!label) return;

      label.style.display = 'inline-block';
      let asterisk = label.querySelector('.asap-phone-asterisk');
      if (!asterisk) {
        const existingSpans = label.querySelectorAll('span');
        existingSpans.forEach(function(s) { s.remove(); });

        asterisk = document.createElement('span');
        asterisk.className = 'asap-phone-asterisk text-danger';
        asterisk.style.color = '#e52e2e';
        asterisk.style.marginLeft = '4px';
        asterisk.style.display = 'inline';
        asterisk.textContent = '*';
        label.appendChild(asterisk);
      }
    }

    // Helper: Anti-spam email validator
    function validateEmailString(email) {
      if (!email || !email.trim()) return { valid: false, message: 'Please enter your email address.' };
      
      const cleanEmail = email.trim().toLowerCase();

      // Standard RFC email format check
      const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
      if (!emailRegex.test(cleanEmail)) {
        return { valid: false, message: 'Please enter a valid email address (e.g. name@domain.com).' };
      }

      const parts = cleanEmail.split('@');
      const user = parts[0];
      const fullDomain = parts[1];

      // Domain must contain a valid name before the TLD (minimum 2 chars: e.g. "s.com" is invalid, "me.com" is valid)
      const domainParts = fullDomain.split('.');
      const domainName = domainParts[0];
      const tld = domainParts.slice(1).join('.');

      if (!domainName || domainName.length < 2) {
        return { valid: false, message: 'Please enter a legitimate domain name (e.g. company.com).' };
      }

      // Check for keyboard mashing or random consonants with no vowels (e.g. sdfs, asdf, qwrt, ghjk, etc.)
      // Normal usernames or names almost always have at least one vowel, digit, or reasonable character
      const commonMashes = ['asdf', 'sdfs', 'asdfg', 'qwer', 'qwerty', 'zxcv', 'hjkl', 'test', 'fake', 'none', 'dummy', 'temp'];
      for (let i = 0; i < commonMashes.length; i++) {
        if (user.includes(commonMashes[i]) || domainName.includes(commonMashes[i])) {
          return { valid: false, message: 'Please provide a legitimate email address.' };
        }
      }

      // Reject all identical repeated characters (e.g. aaaaa@, sssss@)
      if (/^([a-z0-9])\1+$/.test(user) || /^([a-z0-9])\1+$/.test(domainName)) {
        return { valid: false, message: 'Please enter a legitimate email address.' };
      }

      // Reject known temporary / burner / fake domains
      const blockedDomains = [
        'mailinator.com', 'tempmail.com', '10minutemail.com', 'guerrillamail.com',
        'trashmail.com', 'yopmail.com', 'test.com', 'example.com', 'fake.com',
        'asdf.com', 'sample.com', 'none.com', 'xyz.com', 's.com', 'a.com', 'b.com'
      ];
      if (blockedDomains.includes(fullDomain)) {
        return { valid: false, message: 'Please provide an active business or personal email address.' };
      }

      // Reject usernames that have 0 vowels and are 4+ letters long (pure consonant gibberish like "sdfg", "qwrty")
      if (user.length >= 4 && !/[aeiouy0-9]/.test(user)) {
        return { valid: false, message: 'Please enter a valid email address.' };
      }

      // Reject domain names that have 0 vowels (pure consonant keyboard mashing like "sdfgh.com")
      if (domainName.length >= 4 && !/[aeiouy0-9]/.test(domainName)) {
        return { valid: false, message: 'Please enter a valid domain.' };
      }

      return { valid: true };
    }

    // Helper: Anti-spam phone validator
    function validatePhoneString(phone) {
      if (!phone || !phone.trim()) {
        return { valid: false, message: 'Please enter your WhatsApp contact number.' };
      }

      const digits = phone.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) {
        return { valid: false, message: 'Please enter a valid phone number (7 to 15 digits).' };
      }

      // Reject all identical digits (e.g. 00000000, 11111111, 9999999999)
      if (/^(\d)\1+$/.test(digits)) {
        return { valid: false, message: 'Please enter a valid phone number (repeated digits not accepted).' };
      }

      // Reject common ascending / descending ladders
      const ladders = ['12345678', '23456789', '87654321', '98765432', '01234567', '123456789', '9876543210', '1234567890'];
      for (let i = 0; i < ladders.length; i++) {
        if (digits.includes(ladders[i])) {
          return { valid: false, message: 'Please enter a legitimate phone number.' };
        }
      }

      return { valid: true };
    }

    // Phone sanitization
    if (phoneInput && !phoneInput.dataset.sanitizationAttached) {
      phoneInput.dataset.sanitizationAttached = 'true';

      phoneInput.addEventListener('keypress', function(e) {
        if (e.ctrlKey || e.metaKey || e.key.length > 1) return;
        if (!/[\d\+\-\s\(\)]/.test(e.key)) {
          e.preventDefault();
        }
      });

      phoneInput.addEventListener('input', function() {
        const cleaned = this.value.replace(/[^\d\+\-\s\(\)]/g, '');
        if (this.value !== cleaned) {
          this.value = cleaned;
        }
        const check = validatePhoneString(this.value);
        if (check.valid) {
          clearError(phoneInput, phoneWrapper);
        }
      });

      phoneInput.addEventListener('blur', function() {
        if (this.value.trim().length > 0) {
          const check = validatePhoneString(this.value);
          if (!check.valid) {
            setError(phoneInput, phoneWrapper, check.message);
          } else {
            clearError(phoneInput, phoneWrapper);
          }
        }
      });
    }

    if (nameInput && !nameInput.dataset.liveValidationAttached) {
      nameInput.dataset.liveValidationAttached = 'true';
      nameInput.addEventListener('input', function() {
        if (this.value.trim().length >= 2) clearError(nameInput, nameWrapper);
      });
      nameInput.addEventListener('blur', function() {
        if (this.value.trim().length > 0 && this.value.trim().length < 2) {
          setError(nameInput, nameWrapper, 'Please enter your full name.');
        }
      });
    }

    if (emailInput && !emailInput.dataset.liveValidationAttached) {
      emailInput.dataset.liveValidationAttached = 'true';
      emailInput.addEventListener('input', function() {
        const check = validateEmailString(this.value.trim());
        if (check.valid) {
          clearError(emailInput, emailWrapper);
        }
      });
      emailInput.addEventListener('blur', function() {
        if (this.value.trim().length > 0) {
          const check = validateEmailString(this.value.trim());
          if (!check.valid) {
            setError(emailInput, emailWrapper, check.message);
          } else {
            clearError(emailInput, emailWrapper);
          }
        }
      });
    }

    // Validation check on form submission
    function validateAllContactFields() {
      let isYes = false;
      q16Radios.forEach(function(radio) {
        if (radio.checked && (radio.value || '').toLowerCase().includes('yes')) {
          isYes = true;
        }
      });

      if (!isYes) {
        clearError(nameInput, nameWrapper);
        clearError(emailInput, emailWrapper);
        clearError(phoneInput, phoneWrapper);
        return true;
      }

      let allValid = true;
      let firstErrorElement = null;

      // 1. Validate Full Name
      const nameVal = nameInput ? nameInput.value.trim() : '';
      if (!nameVal || nameVal.length < 2) {
        setError(nameInput, nameWrapper, 'Please enter your full name.');
        allValid = false;
        if (!firstErrorElement) firstErrorElement = nameWrapper;
      } else {
        clearError(nameInput, nameWrapper);
      }

      // 2. Validate Email with Anti-Spam checks
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const emailCheck = validateEmailString(emailVal);
      if (!emailCheck.valid) {
        setError(emailInput, emailWrapper, emailCheck.message);
        allValid = false;
        if (!firstErrorElement) firstErrorElement = emailWrapper;
      } else {
        clearError(emailInput, emailWrapper);
      }

      // 3. Validate Phone Number with Anti-Spam checks
      const phoneVal = phoneInput ? phoneInput.value.trim() : '';
      const phoneCheck = validatePhoneString(phoneVal);
      if (!phoneCheck.valid) {
        setError(phoneInput, phoneWrapper, phoneCheck.message);
        allValid = false;
        if (!firstErrorElement) firstErrorElement = phoneWrapper;
      } else {
        clearError(phoneInput, phoneWrapper);
      }

      if (!allValid && firstErrorElement) {
        firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      return allValid;
    }

    // Toggle Visibility
    function updateContactFieldsVisibility() {
      let selectedValue = '';
      q16Radios.forEach(function(radio) {
        if (radio.checked) {
          selectedValue = (radio.value || '').trim().toLowerCase();
        }
      });

      const isYes = selectedValue.includes('yes');

      if (isYes) {
        if (nameWrapper) nameWrapper.style.setProperty('display', 'block', 'important');
        if (emailWrapper) emailWrapper.style.setProperty('display', 'block', 'important');
        if (phoneWrapper) phoneWrapper.style.setProperty('display', 'block', 'important');

        ensureInlineAsterisk(nameWrapper);
        ensureInlineAsterisk(emailWrapper);
        ensureInlineAsterisk(phoneWrapper);

        if (phoneInput) {
          phoneInput.style.setProperty('padding-left', '48px', 'important');
        }
      } else {
        if (nameWrapper) nameWrapper.style.setProperty('display', 'none', 'important');
        if (emailWrapper) emailWrapper.style.setProperty('display', 'none', 'important');
        if (phoneWrapper) phoneWrapper.style.setProperty('display', 'none', 'important');

        clearError(nameInput, nameWrapper);
        clearError(emailInput, emailWrapper);
        clearError(phoneInput, phoneWrapper);
      }
    }

    q16Radios.forEach(function(radio) {
      if (!radio.dataset.contactTriggerAttached) {
        radio.dataset.contactTriggerAttached = 'true';
        radio.addEventListener('change', updateContactFieldsVisibility);
      }
    });

    // Form submission interceptor
    const submitBtn = document.querySelector('.form-builder--btn-submit button, button[type="submit"], .btn-dark.button-element');
    const form = document.getElementById('_builder-form') || (submitBtn ? submitBtn.closest('form') : null);

    if (submitBtn && !submitBtn.dataset.contactValidationAttached) {
      submitBtn.dataset.contactValidationAttached = 'true';
      submitBtn.addEventListener('click', function(e) {
        const isValid = validateAllContactFields();
        if (!isValid) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          return false;
        }
      }, true);
    }

    if (form && !form.dataset.contactFormValidationAttached) {
      form.dataset.contactFormValidationAttached = 'true';
      form.addEventListener('submit', function(e) {
        const isValid = validateAllContactFields();
        if (!isValid) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          return false;
        }
      }, true);
    }

    updateContactFieldsVisibility();
  }

  /* ==========================================================================
     2. DISABLE REMAINING CHECKBOXES ONCE 2 ARE SELECTED (Q4 & Q5)
     ========================================================================== */
  function setupMaxTwoCheckboxes() {
    const q4Boxes = document.querySelectorAll(
      'input[type="checkbox"][name*="biu5mk6365Z9qVZZF0PF"], #el_TBmPjtzVGVSPNqxYpBuQ_biu5mk6365Z9qVZZF0PF_3 input[type="checkbox"]'
    );
    const q5Boxes = document.querySelectorAll(
      'input[type="checkbox"][name*="YBQNDTjW9SMhtgc7N2Rc"], #el_TBmPjtzVGVSPNqxYpBuQ_YBQNDTjW9SMhtgc7N2Rc_4 input[type="checkbox"]'
    );

    function applyDisableLogic(checkboxList, maxAllowed) {
      if (!checkboxList || checkboxList.length === 0) return;

      function updateDisabledState() {
        let checkedCount = 0;
        checkboxList.forEach(function(cb) {
          if (cb.checked) checkedCount++;
        });

        const shouldDisableUnchecked = checkedCount >= maxAllowed;

        checkboxList.forEach(function(cb) {
          const parentLabel = cb.closest('label');
          if (!cb.checked) {
            cb.disabled = shouldDisableUnchecked;
            if (parentLabel) {
              if (shouldDisableUnchecked) {
                parentLabel.classList.add('asap-option-disabled');
                parentLabel.style.opacity = '0.45';
                parentLabel.style.cursor = 'not-allowed';
                parentLabel.style.pointerEvents = 'none';
              } else {
                parentLabel.classList.remove('asap-option-disabled');
                parentLabel.style.opacity = '1';
                parentLabel.style.cursor = 'pointer';
                parentLabel.style.pointerEvents = 'auto';
              }
            }
          } else {
            cb.disabled = false;
            if (parentLabel) {
              parentLabel.classList.remove('asap-option-disabled');
              parentLabel.style.opacity = '1';
              parentLabel.style.cursor = 'pointer';
              parentLabel.style.pointerEvents = 'auto';
            }
          }
        });
      }

      checkboxList.forEach(function(box) {
        if (!box.dataset.maxLimitAttached) {
          box.dataset.maxLimitAttached = 'true';
          box.addEventListener('change', updateDisabledState);
        }
      });

      updateDisabledState();
    }

    applyDisableLogic(q4Boxes, 2);
    applyDisableLogic(q5Boxes, 2);
  }

  /* ==========================================================================
     3. ENSURE QUESTIONS Q1 - Q16 ARE FULLY VISIBLE
     ========================================================================== */
  function ensureQuestionsVisible() {
    const allCards = document.querySelectorAll('.col-12.form-field-wrapper');
    allCards.forEach(function(card) {
      if (
        card && card.id && (
          card.id.includes('phone') ||
          card.id.includes('full_name') ||
          card.id.includes('email') ||
          card.id.includes('_header_') ||
          card.querySelector('input[name="phone"]') ||
          card.querySelector('input[name="full_name"]') ||
          card.querySelector('input[name="email"]')
        )
      ) {
        return;
      }
      if (card && card.style.display === 'none') {
        card.style.setProperty('display', 'block', 'important');
      }
    });
  }

  /* ==========================================================================
     4. CLEAN UP RESIDUAL HEADINGS / SUBHEADERS
     ========================================================================== */
  function cleanSubheaders() {
    const subheaders = document.querySelectorAll(
      '.col-12.form-field-wrapper:has(.heading-element), [id*="_header_"]'
    );
    subheaders.forEach(function(el) {
      el.style.setProperty('background', 'transparent', 'important');
      el.style.setProperty('border', 'none', 'important');
      el.style.setProperty('box-shadow', 'none', 'important');
      el.style.setProperty('padding-bottom', '0', 'important');
      el.style.setProperty('margin-bottom', '0', 'important');
    });
  }

  /* ==========================================================================
     5. FIX THANK YOU SCREEN HEIGHT & AUTO-SCROLL
     ========================================================================== */
  function fixThankYouScreen() {
    const thankYouMsg = document.querySelector('.thank-you-message');
    if (thankYouMsg) {
      const formBuilder = document.getElementById('_builder-form');
      if (formBuilder) {
        formBuilder.style.setProperty('min-height', 'auto', 'important');
        formBuilder.style.setProperty('height', 'auto', 'important');
        formBuilder.style.setProperty('padding', '0', 'important');
      }

      if (!window.hasScrolledToThankYou) {
        window.hasScrolledToThankYou = true;
        const surveySection = document.getElementById('section-tPZRuwG2v6') || thankYouMsg;
        if (surveySection) {
          surveySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }
  }

  function init() {
    setupConditionalContactFields();
    setupMaxTwoCheckboxes();
    ensureQuestionsVisible();
    cleanSubheaders();
    fixThankYouScreen();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  const observer = new MutationObserver(function() {
    init();
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
</script>
